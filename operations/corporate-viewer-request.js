function handler(event) {
  var request = event.request;
  if (request.headers.host.value.toLowerCase() !== "www.openskillnepal.com") return request;
  var params = [];
  Object.keys(request.querystring || {}).forEach(function(key) {
    var entry = request.querystring[key];
    (entry.multiValue || [entry]).forEach(function(item) {
      params.push(encodeURIComponent(key) + "=" + encodeURIComponent(item.value || ""));
    });
  });
  return {
    statusCode: 308,
    statusDescription: "Permanent Redirect",
    headers: {
      location: { value: "https://openskillnepal.com" + request.uri + (params.length ? "?" + params.join("&") : "") },
      "cache-control": { value: "no-store" }
    }
  };
}
