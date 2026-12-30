import React from "react";

const Title = ({ text1, text2 }) => {
  return (
    <h2 className="font-bold tracking-tight mb-3">
      {text1} {text2}
    </h2>
  );
};

export default Title;
