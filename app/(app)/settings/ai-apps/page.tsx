import { AgentKeys } from "@/components/agent-keys";
import { ConnectedApps } from "@/components/connected-apps";

export default function AiAppsPage() {
  return (
    <div className="space-y-12">
      <ConnectedApps />
      <AgentKeys />
    </div>
  );
}
