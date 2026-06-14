import type { Job, Skill, User } from "../types";
import type { LlmClient } from "../llm";
import { matchUser } from "../matching";
import MatchCard from "./MatchCard";

interface Props {
  user: User;
  jobs: Job[];
  skillById: Record<string, Skill>;
  jobById: Record<string, Job>;
  client: LlmClient;
}

// S2 のメイン領域。選んだ利用者に対する上位3件の候補を提示する（SPEC §8）。
export default function MatchResults({
  user,
  jobs,
  skillById,
  jobById,
  client,
}: Props) {
  const top = matchUser(user, jobs, 3);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-base font-bold text-slate-900">
          {user.alias} さんの適職候補（上位3件）
        </h2>
        <p className="mt-0.5 text-sm text-slate-500">
          適合度は「この職務との適合度の目安」です。根拠と次の一手をあわせてご確認ください。
        </p>
      </div>

      {top.map((core, i) => (
        <MatchCard
          key={core.jobId}
          user={user}
          core={core}
          job={jobById[core.jobId]}
          skillById={skillById}
          client={client}
          rank={i + 1}
        />
      ))}
    </div>
  );
}
