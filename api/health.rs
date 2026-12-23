use namegram::api::health_payload;
use namegram::http::{json_response, method_not_allowed};
use vercel_runtime::{Error, Request, Response, ResponseBody, run, service_fn};

#[tokio::main]
async fn main() -> Result<(), Error> {
    run(service_fn(handler)).await
}

async fn handler(req: Request) -> Result<Response<ResponseBody>, Error> {
    if req.method().as_str() != "GET" {
        return method_not_allowed("GET");
    }
    json_response(200, health_payload())
}
