#!/bin/bash
#
# Run the integration tests against a remote host. Also supports saving the
# test artifacts.
#
# This script is only used for CI. For development, npm run test can be used.
#
set -o errexit
set -o nounset
set -o pipefail

# Check required env vars
for required_env_var in \
  PLAYWRIGHT_BASE_URL \
  CI \
  AWS_DEFAULT_REGION \
  AWS_ACCESS_KEY_ID \
  AWS_SECRET_ACCESS_KEY \
  S3_BUCKET \
  ROLLOUT_NAMESPACE \
  ROLLOUT_NAME \
  ROLLOUT_VERSION \
  POD_NAME \
; do
  if [[ -z "${!required_env_var:-}" ]]; then
    echo "Error: ${required_env_var} env var is required"
    exit 1
  fi
done

# Log env vars
echo "Starting Playwright tests with parameters:"
echo "- PLAYWRIGHT_BASE_URL: ${PLAYWRIGHT_BASE_URL}"
echo "- CI: ${CI}"
echo "- AWS_DEFAULT_REGION: ${AWS_DEFAULT_REGION}"
echo "- AWS_ACCESS_KEY_ID: ***"
echo "- AWS_SECRET_ACCESS_KEY: ***"
echo "- S3_BUCKET: ${S3_BUCKET}"
echo "- ROLLOUT_NAMESPACE: ${ROLLOUT_NAMESPACE}"
echo "- ROLLOUT_NAME: ${ROLLOUT_NAME}"
echo "- ROLLOUT_VERSION: ${ROLLOUT_VERSION}"
echo "- POD_NAME: ${POD_NAME}"

# Clean up previous results
rm -rf playwright-report test-results playwright-report.tar.gz test-results.tar.gz tests-failed.txt

# Run playwright tests
if npm run test; then
  echo "Tests passed. Exiting cleanly"
  exit 0
else
  echo "Test failures. Uploading results to s3"

  tar -czf playwright-report.tar.gz playwright-report
  tar -czf test-results.tar.gz test-results

  POD_ARTIFACT_DIR="s3://${S3_BUCKET}/rollout-artifacts/${ROLLOUT_NAMESPACE}/${ROLLOUT_NAME}/${ROLLOUT_VERSION}/${POD_NAME}"

  echo "Uploading to artifact dir: ${POD_ARTIFACT_DIR}"
  aws s3 cp --no-progress --content-type "application/x-gzip" playwright-report.tar.gz "${POD_ARTIFACT_DIR}/playwright-report.tar.gz"
  aws s3 cp --no-progress --content-type "application/x-gzip" test-results.tar.gz "${POD_ARTIFACT_DIR}/test-results.tar.gz"

  echo "Uploading to artifact dir complete. Exiting with error due to test failures"
  exit 1
fi
