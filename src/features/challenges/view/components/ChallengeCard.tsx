import React from "react";
import { Challenge } from "../../domain/challenges";

import { useNavigate } from "react-router-dom";

type Props = {
  challenge: Challenge;
};
const ChallengeCard: React.FC<Props> = ({ challenge }) => {
  const navigate = useNavigate();

  function handleClick() {
    navigate(`/challenges/${challenge.title}`);
  }
  return (
    <article className="challengeCard">
      <h2>{challenge.title}</h2>
      <p>{challenge.description}</p>
      <button onClick={handleClick}>Try it Out</button>
    </article>
  );
};

export default ChallengeCard;
