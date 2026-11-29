import { defineRailway, github, project, service, volume } from "railway/iac";
// This repository manages only its own resources in the environment. Other
// repositories export their own partial name.
// See https://docs.railway.com/infrastructure-as-code#multi-repo-projects
export const partial = "jo-be";
export default defineRailway(() => {
  // Admin image uploads (UPLOAD_DIR=/data/uploads). Must stay declared, or apply detaches it.
  const uploads = volume("jo-be-volume", { region: "sfo", sizeMB: 50000 });
  const joBe = service("jo-be", {
    source: github("StudioRetrux/jo-website", { branch: "master", checkSuites: false }),
    build: { buildCommand: "npm install && npm run build", buildEnvironment: "V3", builder: "RAILPACK" },
    start: "npm run start",
    preDeploy: "npm run db:deploy",
    replicas: { "sfo": 1 },
    deploy: { limitOverride: { containers: { cpu: 8, memoryBytes: 8000000000 } } },
    domains: ["rtrx.yohanespnjtn.studio", "yohanespnjtn.studio"],
    volumeMounts: { "/data": uploads },
  });

  return project("Jo Web", {
    variables: { managed: false },
    resources: [joBe, uploads],
  });
});
