import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from "react";
import { io } from "socket.io-client";

export const Route = createFileRoute('/createdpoll/$id')({
  component: CreatedPoll,
})

const BASE_URL = import.meta.env.VITE_SERVER_URL || "http://localhost:8080";
const socket = io(`${BASE_URL}`);

interface Poll {
  question: string;
  title: string;
  description?: string;
  visibility: "public" | "private";
  duration: string;
  answers: {
    name: string;
  }[];
}

function CreatedPoll() {
  const { id } = Route.useParams()
  const navigate = useNavigate()
  const [poll, setPoll] = useState<null | Poll>(null);
  const [voted, setVoted] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");

    fetch(`${BASE_URL}api/createdpoll/${id}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
      },
    })
      .then(res => res.json())
      .then(data => {
        setPoll(data.poll);
        setLoading(false);

        // Check if user already voted on this private poll
        if (data.poll.visibility === "private") {
          const userVotes = JSON.parse(localStorage.getItem("userVotes") || "{}");
          if (userVotes[id]) {
            setVoted(true);
          }
        }
      })
      .catch(err => {
        setLoading(false);
      });

    return () => {
      socket.off("voteUpdate");
    };
  }, [id]);

  const handleVote = (answerIndex: number) => {
    if (!voted && poll) {
      socket.emit("vote", { pollId: id, answerIndex });
      setVoted(true);

      // Track vote in localStorage for private polls
      if (poll.visibility === "private") {
        const userVotes = JSON.parse(localStorage.getItem("userVotes") || "{}");
        userVotes[id] = true;
        localStorage.setItem("userVotes", JSON.stringify(userVotes));
      }
    }
  };

  if (loading) return <div>Loading poll...</div>;
  if (!poll) return <div>Poll not found</div>;

  return (
    <div className="min-h-screen bg-zinc-100 py-10 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white border border-zinc-300 shadow-sm">

          <div className="border-b border-zinc-300 px-6 py-5">
            <div className="mb-4">
              <h2 className="text-3xl font-bold text-zinc-900 mb-2">{poll.title}</h2>
              {poll.description && (
                <p className="text-zinc-600">{poll.description}</p>
              )}
            </div>

            <div className="mb-4 flex gap-3">
              <span className="text-sm bg-zinc-100 px-3 py-1 rounded-full text-zinc-600">
                {poll.visibility === "private" ? "🔒 Private" : "🌐 Public"}
              </span>
              <span className="text-sm bg-zinc-100 px-3 py-1 rounded-full text-zinc-600">
                ⏱ {poll.duration}
              </span>
            </div>
            <h3 className="text-2xl font-bold text-zinc-900">
              {poll.question}
            </h3>
          </div>

          <div className="p-6">
            <div className="space-y-4">
              {poll.answers.map((answer, index) => (
                <div
                  key={index}
                  className="border border-zinc-300 flex items-center justify-between"
                >
                  <button
                    onClick={() => handleVote(index)}
                    disabled={voted}
                    className={`
                  px-5 py-3 border border-black transition w-full text-left
                  ${voted
                        ? "opacity-60 cursor-not-allowed bg-zinc-200 text-zinc-600"
                        : "hover:bg-black hover:text-white bg-white text-black"}
                `}
                  >
                    {answer.name}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {voted && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg p-8 max-w-sm mx-auto text-center">
            <div className="mb-4">
              <div className="text-2xl mb-4 font-bold"><span className='bg-black text-slate-200
              px-2 rounded'>P</span> Pollify</div>
              <h2 className="text-2xl font-bold text-green-600 mb-2">Vote Submitted!</h2>
              <p className="text-zinc-600">
                Your vote has been recorded successfully. You can only vote once on this poll.
              </p>
            </div>
            <button
              onClick={() => navigate({ to: '/' })}
              className="w-full bg-black text-white px-6 py-3 rounded hover:bg-zinc-800 transition font-medium"
            >
              Go Back to Home
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
