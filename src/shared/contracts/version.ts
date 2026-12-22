import { version } from "../../../package.json";
export const release = "v" + version.split(".").slice(0, 2).join(".");
