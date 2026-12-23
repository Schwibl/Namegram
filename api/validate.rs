use namegram::api::{ValidateBody, parse_json, validate_payload};
use namegram::http::{bad_request, json_response, method_not_allowed, read_body};
use vercel_runtime::{Error, Request, Response, ResponseBody, run, service_fn};

#[tokio::main]
async fn main() -> Result<(), Error> {
    run(service_fn(handler)).await
}

async fn handler(req: Request) -> Result<Response<ResponseBody>, Error> {
    if req.method().as_str() != "POST" {
        return method_not_allowed("POST");
    }
    let bytes = read_body(req).await?;
    let body: ValidateBody = match parse_json(&bytes) {
        Ok(value) => value,
        Err(message) => return bad_request(&message),
    };
    match validate_payload(body) {
        Ok(payload) => json_response(200, payload),
        Err(message) => bad_request(&message),
    }
}
