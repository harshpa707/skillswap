import { Children, cloneElement, isValidElement } from "react";

function animateLetters(content, keyPrefix = "animated") {
  return Children.map(content, (child, childIndex) => {
    if (typeof child === "string" || typeof child === "number") {
      return Array.from(String(child)).map((letter, letterIndex) =>
        letter === " " ? (
          " "
        ) : (
          <span
            className="animated-letter"
            key={`${keyPrefix}-${childIndex}-${letterIndex}`}
            style={{ animationDelay: `${Math.min(letterIndex, 40) * 20}ms` }}
          >
            {letter}
          </span>
        )
      );
    }

    if (isValidElement(child)) {
      return cloneElement(
        child,
        {},
        animateLetters(child.props.children, `${keyPrefix}-${childIndex}`)
      );
    }

    return child;
  });
}

function AnimatedText({ children }) {
  return <span className="animated-text">{animateLetters(children)}</span>;
}

export default AnimatedText;
