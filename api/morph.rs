use namegram::api::{morph_payload, parse_json};
use namegram::http::{bad_request, client_ip, json_response, method_not_allowed, read_body};
use namegram::morph::MorphRequest;
use vercel_runtime::{Error, Request, Response, ResponseBody, run, service_fn};

#[tokio::main]
async fn main() -> Result<(), Error> {
    run(service_fn(handler)).await
}

async fn handler(req: Request) -> Result<Response<ResponseBody>, Error> {
    if req.method().as_str() != "POST" {
        return method_not_allowed("POST");
    }
    let ip = client_ip(&req);
    let bytes = read_body(req).await?;
    let body: MorphRequest = match parse_json(&bytes) {
        Ok(value) => value,
        Err(message) => return bad_request(&message),
    };
    match morph_payload(body, &ip).await {
        Ok(payload) => json_response(200, payload),
        Err(message) => bad_request(&message),
    }
}
