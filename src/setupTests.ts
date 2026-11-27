// jest-dom adds custom jest matchers for asserting on DOM nodes.
import "@testing-library/jest-dom";
import { TextDecoder, TextEncoder } from "util";
import { ReadableStream, TransformStream } from "stream/web";
import { OpenAPI } from "./services/generated";

OpenAPI.ENCODE_PATH = encodeURIComponent;
OpenAPI.TOKEN = async () =>
  localStorage.getItem("accessToken") ||
  sessionStorage.getItem("accessToken") ||
  "";

if (typeof global.TextEncoder === "undefined") {
  global.TextEncoder = TextEncoder;
}
if (typeof global.TextDecoder === "undefined") {
  global.TextDecoder = TextDecoder as typeof global.TextDecoder;
}
if (typeof global.ReadableStream === "undefined") {
  global.ReadableStream =
    ReadableStream as unknown as typeof global.ReadableStream;
}
if (typeof global.TransformStream === "undefined") {
  global.TransformStream =
    TransformStream as unknown as typeof global.TransformStream;
}
