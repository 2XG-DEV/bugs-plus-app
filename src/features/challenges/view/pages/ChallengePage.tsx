import React from "react";
import { useParams } from "react-router-dom";

import { useQuery } from "@tanstack/react-query";
import { Challenge } from "../../domain/challenges";
import Editor from "../../../editor/view/Editor";

const ChallengePage = () => {
  let { title } = useParams();

  const { data } = useQuery<Challenge>({
    queryKey: ["challenge", title],
    queryFn: async () => {
      return fetch(
        `${import.meta.env.VITE_NODE_API_URL ?? "http://localhost:3001"}/challenges/${title}`
      ).then((res) => res.json());
    },
  });

  return (
    <div className="challenge">
      <div className="challenge__description">
        <h1>{data?.title}</h1>
        <p>{data?.content}</p>
        <h2>Examples</h2>
        {data?.examples.map((example, index) => (
          <div className="challenge__example" key={index}>
            <p>X : {example.xValue}</p>
            <p>Y : {example.yValue}</p>
            <p>Expected : {example.expectedValue}</p>
          </div>
        ))}
      </div>
      <Editor />
    </div>
  );
};

export default ChallengePage;
