/** Rules, shared by the help dialog and the /how-to-play page. */
export function HowToPlayContent() {
  return (
    <ol className="space-y-3 text-[15px] leading-relaxed">
      <li>
        <strong className="font-display">1. Vote.</strong> Answer today&apos;s five questions honestly. There are no
        right answers — your votes become tomorrow&apos;s puzzle.
      </li>
      <li>
        <strong className="font-display">2. Predict.</strong> For yesterday&apos;s questions, guess what percentage of
        players picked the highlighted answer.
      </li>
      <li>
        <strong className="font-display">3. Score.</strong> Each question is worth 100 points, minus one for every
        percentage point you miss by. Within 3 points is a 🎯 <em>called it</em>.
      </li>
    </ol>
  );
}
