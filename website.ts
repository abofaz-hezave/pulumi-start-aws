import * as aws from "@pulumi/aws";
import * as pulumi from "@pulumi/pulumi";

export interface AwsS3WebsiteArgs {
  files: string[];
}

export class AwsS3Website extends pulumi.ComponentResource {
  public readonly url: pulumi.Output<string>;

  constructor(
    name: string,
    args: AwsS3WebsiteArgs,
    opts?: pulumi.CustomResourceOptions,
  ) {
    super("quickstart:index:AwsS3Website", name, args, opts);

    const bucket = new aws.s3.Bucket(
      "my-bucket",
      {},
      {
        parent: this,
      },
    );

    const website = new aws.s3.BucketWebsiteConfiguration(
      "webiste",
      {
        bucket: bucket.id,
        indexDocument: {
          suffix: "index.html",
        },
      },
      { parent: this },
    );

    const ownershipControls = new aws.s3.BucketOwnershipControls(
      "ownership-controls",
      {
        bucket: bucket.id,
        rule: {
          objectOwnership: "ObjectWriter",
        },
      },
      { parent: this },
    );

    const publicAccessBlock = new aws.s3.BucketPublicAccessBlock(
      "public-access-block",
      {
        bucket: bucket.id,
        blockPublicAcls: false,
      },
      { parent: this },
    );

    for (const file of args.files) {
      new aws.s3.BucketObject(
        file,
        {
          bucket: bucket.id,
          source: new pulumi.asset.FileAsset(file),
          contentType: "text/html",
          acl: "public-read",
        },
        { dependsOn: [ownershipControls, publicAccessBlock] },
      );
    }

    this.url = pulumi.interpolate`http://${website.websiteEndpoint}`;

    this.registerOutputs({ url: this.url });
  }
}
