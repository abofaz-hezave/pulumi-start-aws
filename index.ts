import { AwsS3Website } from "./website";

const website = new AwsS3Website("my-website", {
  files: ["index.html"],
});

export const url = website.url;
