export function checkProtocol(url) {
    return url.startsWith("http://") || url.startsWith("https://");
}

export function addProtocol(url) {
    return checkProtocol(url) ? url : "https://" + url;
}