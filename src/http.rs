use http_body_util::BodyExt;
use serde_json::{Value, json};
use vercel_runtime::{Error, Request, Response, ResponseBody};

pub fn client_ip(req: &Request) -> String {
    header_ip(req, "x-forwarded-for")
        .or_else(|| header_ip(req, "x-real-ip"))
        .unwrap_or_else(|| "unknown".to_string())
}

fn header_ip(req: &Request, name: &str) -> Option<String> {
    req.headers()
        .get(name)
        .and_then(|value| value.to_str().ok())
        .and_then(|value| value.split(',').next())
        .map(str::trim)
        .filter(|value| !value.is_empty())
        .map(ToOwned::to_owned)
}

pub async fn read_body(req: Request) -> Result<Vec<u8>, Error> {
    let bytes = req.into_body().collect().await?.to_bytes();
    Ok(bytes.to_vec())
}

pub fn json_response(status: u16, payload: Value) -> Result<Response<ResponseBody>, Error> {
    Ok(Response::builder()
        .status(status)
        .header("content-type", "application/json; charset=utf-8")
        .header("cache-control", "no-store")
        .body(payload.to_string().into())?)
}

pub fn method_not_allowed(allow: &str) -> Result<Response<ResponseBody>, Error> {
    Ok(Response::builder()
        .status(405)
        .header("allow", allow)
        .header("content-type", "application/json; charset=utf-8")
        .body(json!({ "error": "Method not allowed" }).to_string().into())?)
}

pub fn bad_request(message: &str) -> Result<Response<ResponseBody>, Error> {
    json_response(400, json!({ "error": message }))
}
