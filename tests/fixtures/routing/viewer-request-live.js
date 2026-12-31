function handler(event) {
  var request = event.request;
  var headers = request.headers;
  var host = headers.host && headers.host.value ? headers.host.value.toLowerCase() : "";
  if (request.uri === "/osn-training-urlabari" || request.uri.indexOf("/osn-training-urlabari/") === 0) {
    return {
      statusCode: 503,
      statusDescription: "Service Unavailable",
      headers: { "cache-control": { value: "no-store" }, "content-type": { value: "text/plain; charset=utf-8" } },
      body: "The municipality portal is currently closed. Historical records are retained."
    };
  }
  var qs = "";
  var keys = Object.keys(request.querystring || {});
  if (keys.length > 0) {
    var parts = [];
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      var v = request.querystring[k];
      if (v.multiValue) {
        for (var j = 0; j < v.multiValue.length; j++) {
          parts.push(k + "=" + v.multiValue[j].value);
        }
      } else if (v.value !== undefined && v.value !== "") {
        parts.push(k + "=" + v.value);
      } else {
        parts.push(k);
      }
    }
    qs = "?" + parts.join("&");
  }
  if (request.uri === "/" && (host === "openskillnepal.com" || host === "www.openskillnepal.com")) {
    return {
      statusCode: 302,
      statusDescription: "Found",
      headers: {
        location: { value: "https://school.openskillnepal.com/" + qs },
        "cache-control": { value: "no-store" }
      }
    };
  }
  if (host === "www.openskillnepal.com") {
    return {
      statusCode: 301,
      statusDescription: "Moved Permanently",
      headers: {
        location: { value: "https://openskillnepal.com" + request.uri + qs },
        "cache-control": { value: "public, max-age=300" }
      }
    };
  }
  if (request.uri === "/") {
    return {
      statusCode: 302,
      statusDescription: "Found",
      headers: {
        location: { value: "https://openskillnepal.com/osn-training-urlabari" + qs },
        "cache-control": { value: "no-store" }
      }
    };
  }
  return request;
}