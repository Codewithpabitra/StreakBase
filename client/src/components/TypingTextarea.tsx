import { useEffect, useState, type TextareaHTMLAttributes } from "react";

const prompts = [
  "What did you show up for today?",
  "What problems are you facing?",
  "What did you solve today?",
  "Any thoughts you want to share?",
  "How was your day today?",
  "Say hi👋 to people in the community!",
];

const TypingTextarea = (props: TextareaHTMLAttributes<HTMLTextAreaElement>) => {
  const [index, setIndex] = useState(0);
  const [length, setLength] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const typing = !props.value; // pause once the user starts writing

  useEffect(() => {
    if (!typing || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const full = prompts[index].length;
    const delay = !deleting && length === full ? 1800 : deleting ? 30 : 60;

    const timer = window.setTimeout(() => {
      if (!deleting && length === full) setDeleting(true);
      else if (deleting && length === 0) {
        setDeleting(false);
        setIndex((index + 1) % prompts.length);
      } else setLength(length + (deleting ? -1 : 1));
    }, delay);

    return () => window.clearTimeout(timer);
  }, [typing, index, length, deleting]);

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  return (
    <textarea
      {...props}
      placeholder={reduced ? prompts[0] : `${prompts[index].slice(0, length)}|`}
    />
  );
};

export default TypingTextarea;