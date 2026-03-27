import { useLocation, Link } from 'react-router-dom';

export default function ResultPage() {
  const location = useLocation();
  const data = location.state;

  if (!data) {
    return (
      <div className="text-gray-500">
        Result not available. Please complete the quiz first.
      </div>
    );
  }

  const tabSwitchCount = data.tabSwitches ?? 0;
  const pasteCount = data.pastes ?? 0;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Quiz Result</h1>

      <div className="bg-white border rounded-lg p-5">
        <div className="text-lg font-semibold">
          Score: {data.score}
        </div>
      </div>

      <div className="space-y-3">
        {data.questions?.map((q: any, index: number) => (
          <div
            key={q.id}
            className={`border rounded-lg p-4 ${
              q.correct ? 'bg-green-50' : 'bg-red-50'
            }`}
          >
            <div className="font-medium">
              {index + 1}. {q.prompt}
            </div>

            <div className="text-sm text-gray-600">
              Your Answer: <strong>{q.yourAnswer ?? '-'}</strong>
            </div>

            <div className="text-sm text-gray-600">
              Correct Answer: <strong>{q.correctAnswer}</strong>
            </div>

            <div
              className={`mt-1 font-medium ${
                q.correct ? 'text-green-600' : 'text-red-600'
              }`}
            >
              {q.correct ? 'Correct' : 'Wrong'}
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white border rounded-lg p-4">
        <div className="font-medium mb-1">Activity Summary</div>
        <div className="text-sm text-gray-600">
          Tab switches: {tabSwitchCount}
        </div>
        <div className="text-sm text-gray-600">
          Pastes: {pasteCount}
        </div>
      </div>

      <Link
        to="/"
        className="inline-block border px-4 py-2 rounded-md bg-white hover:bg-gray-100"
      >
        Back to Builder
      </Link>
    </div>
  );
}