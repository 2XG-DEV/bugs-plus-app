import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Challenge } from "../../domain/challenges";
import ChallengeCard from "../components/ChallengeCard";

const ChallengesPage = () => {
  const { data, status } = useQuery({
    queryKey: ["challenges"],
    queryFn: async () => {
      return fetch(
        `${import.meta.env.VITE_NODE_API_URL ?? "http://localhost:3001"}/challenges`
      ).then((res) => res.json());
    },
  });

  return (
    <div>
      {status === "error" && <p>Error fetching data</p>}
      {status === "pending" && <p>Fetching data...</p>}
      {status === "success" && (
        <div>
          {data.map((challenge: Challenge) => (
            <ChallengeCard key={challenge.id} challenge={challenge} />
          ))}
        </div>
      )}
    </div>
  );
};

export default ChallengesPage;
