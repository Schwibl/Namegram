use namegram::api::{
    ValidateBody, WordsBody, health_payload, morph_payload, parse_json, validate_payload,
    words_payload,
};
use namegram::morph::MorphRequest;
use serde_json::{Value, json};
use tokio::io::{AsyncReadExt, AsyncWriteExt};
use tokio::net::{TcpListener, TcpStream};

#[tokio::main]
async fn main() {
    let listener = TcpListener::bind("127.0.0.1:3001")
        .await
        .expect("bind 3001");
    println!("namegram api on http://127.0.0.1:3001");
    loop {
        let (stream, _) = listener.accept().await.expect("accept");
        tokio::spawn(async move {
            let _ = handle(stream).await;
        });
    }
}

async fn handle(mut stream: TcpStream) -> std::io::Result<()> {
    let mut buf = vec![0u8; 65536];
    let n = stream.read(&mut buf).await?;
    if n == 0 {
        return Ok(());
    }
    let raw = String::from_utf8_lossy(&buf[..n]);
    let (head, body) = split_http(&raw);
    let mut lines = head.lines();
    let request_line = lines.next().unwrap_or("");
    let mut parts = request_line.split_whitespace();
    let method = parts.next().unwrap_or("");
    let path = parts.next().unwrap_or("");
    if method == "OPTIONS" {
        return write_response(&mut stream, 204, "").await;
    }
    let ip = client_ip(head);
    let (status, payload) = route(method, path, body, &ip).await;
    write_response(&mut stream, status, &payload.to_string()).await
}

fn client_ip(head: &str) -> String {
    for line in head.lines() {
        let lower = line.to_ascii_lowercase();
        if let Some(rest) = lower.strip_prefix("x-forwarded-for:")
            && let Some(ip) = rest
                .split(',')
                .next()
                .map(str::trim)
                .filter(|ip| !ip.is_empty())
        {
            return ip.to_string();
        }
        if let Some(rest) = lower.strip_prefix("x-real-ip:")
            && !rest.trim().is_empty()
        {
            return rest.trim().to_string();
        }
    }
    "local".to_string()
}

async fn route(method: &str, path: &str, body: &str, ip: &str) -> (u16, Value) {
    match (method, path) {
        ("GET", "/api/health") => (200, health_payload()),
        ("POST", "/api/words") => match parse_json::<WordsBody>(body.as_bytes()) {
            Ok(parsed) => match words_payload(parsed) {
                Ok(value) => (200, value),
                Err(message) => (400, json!({ "error": message })),
            },
            Err(message) => (400, json!({ "error": message })),
        },
        ("POST", "/api/validate") => match parse_json::<ValidateBody>(body.as_bytes()) {
            Ok(parsed) => match validate_payload(parsed) {
                Ok(value) => (200, value),
                Err(message) => (400, json!({ "error": message })),
            },
            Err(message) => (400, json!({ "error": message })),
        },
        ("POST", "/api/morph") => match parse_json::<MorphRequest>(body.as_bytes()) {
            Ok(parsed) => match morph_payload(parsed, ip).await {
                Ok(value) => (200, value),
                Err(message) => (400, json!({ "error": message })),
            },
            Err(message) => (400, json!({ "error": message })),
        },
        (_, "/api/health" | "/api/words" | "/api/validate" | "/api/morph") => {
            (405, json!({ "error": "Method not allowed" }))
        }
        _ => (404, json!({ "error": "Not found" })),
    }
}

fn split_http(raw: &str) -> (&str, &str) {
    raw.split_once("\r\n\r\n")
        .or_else(|| raw.split_once("\n\n"))
        .unwrap_or((raw, ""))
}

async fn write_response(stream: &mut TcpStream, status: u16, body: &str) -> std::io::Result<()> {
    let reason = match status {
        200 => "OK",
        204 => "No Content",
        400 => "Bad Request",
        404 => "Not Found",
        405 => "Method Not Allowed",
        _ => "OK",
    };
    let response = format!(
        "HTTP/1.1 {status} {reason}\r\ncontent-type: application/json; charset=utf-8\r\naccess-control-allow-origin: *\r\naccess-control-allow-headers: content-type\r\naccess-control-allow-methods: GET,POST,OPTIONS\r\ncontent-length: {}\r\nconnection: close\r\n\r\n{body}",
        body.len()
    );
    stream.write_all(response.as_bytes()).await
}
