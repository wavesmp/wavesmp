# <img src="https://s3-us-west-2.amazonaws.com/assets.wavesmusicplayer.com/waves-logo-full.png"/>

A multi-tenant music player with a client/server architecture.
Manages your personal music collection on the cloud.

# Features

- Responsive web design supports multiple screen sizes
- Client directly talks to the cloud to manage music. Stream anywhere
- Music metadata is stored locally to quickly view your entire library
- Supports multiple users by integrating with identity providers (Google, or email/password through Cognito)

# Requirements

- Kubernetes
- [Google Auth Client ID](https://developers.google.com/identity/sign-in/web/sign-in)
- Optionally, a Cognito user pool for email/password sign in
- [S3 bucket configured for Google (and optionally Cognito) auth](./aws)

# Instructions

- Optionally, run the `scripts/backups/restore.sh <bucket_name>` script if restoring from an s3 bucket
- Rename `./k8s/examples/waves-server-rust-config-map.example.yaml` as `./k8s/waves-server-rust-config-map.yaml`
- Substitute Google client id in the copied yaml. Fill in the `cognito` section for email/password sign in, or remove it
- Apply the k8s manifest in the `./k8s` directory

# Publishing Images

- See the [waves-client-web package](./client) for publishing images
- See the [waves-server-rust package](./server) for publishing images
