import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { io } from 'socket.io-client'

const BASE_URL = import.meta.env.VITE_SERVER_URL || "http://localhost:8080";
const socket = io(`${BASE_URL}`);

interface Poll {
  id?: string;
  question: string;
  description?: string;
  title: string;
  visibility: "public" | "private";
  duration: string;
  answers: {
    name: string;
  }[];
  votes?: number[];
}

export const Route = createFileRoute('/pollDetails/$id')({
  component: RouteComponent,
})

function RouteComponent() {
  const { id } = Route.useParams();
  const [poll, setPoll] = useState<Poll | null>(null);
  const [loading, setLoading] = useState(true);
  const [link, setLink] = useState("");
  const [currentPoll, setCurrentPoll] = useState<false | Poll>(false);

  useEffect(() => {
    const fetchPoll = async () => {
      try {
        const response = await fetch(`${BASE_URL}api/polldetails/${id}`);
        const data = await response.json();
        if (data.success) {
          setPoll({ ...data.poll, id, votes: data.votes });
        }

        setLink(data.link);
      } catch (error) {
        console.error('Error fetching poll:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPoll();

    socket.on("voteUpdate", (data) => {
      if (data.pollId === id) {
        setPoll((prev) => prev ? { ...prev, votes: data.votes } : null);
      }
    });

    return () => {
      socket.off("voteUpdate");
    };
  }, [id]);


  useEffect(() => {
    socket.on("newPoll", (poll) => {
      setCurrentPoll(poll);
    });

    socket.on("voteUpdate", (data) => {
      if (currentPoll && data.pollId === currentPoll.id) {
        setCurrentPoll({ ...currentPoll, votes: data.votes });
      }
    });

    return () => {
      socket.off("newPoll");
      socket.off("voteUpdate");
    };
  }, [currentPoll]);

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-100 py-10 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-zinc-600">Loading poll...</p>
        </div>
      </div>
    );
  }

  if (!poll) {
    return (
      <div className="min-h-screen bg-zinc-100 py-10 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-zinc-600">Poll not found</p>
        </div>
      </div>
    );
  }

  const totalVotes = poll.votes?.reduce((a, b) => a + b, 0) || 0;

  return (
    <div className="min-h-screen bg-zinc-100 py-10 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white border border-zinc-300 p-8 shadow-sm">
          <h1 className="text-3xl font-bold text-zinc-900 mb-2">{poll.title}</h1>

          {poll.description && (
            <p className="text-zinc-600 mb-6">{poll.description}</p>
          )}

          <div className="mb-2 flex gap-3">
            <span className="text-sm bg-zinc-100 px-3 py-1 rounded-full text-zinc-600">
              {poll.visibility === "private" ? "🔒 Private" : "🌐 Public"}
            </span>
            <span className="text-sm bg-zinc-100 px-3 py-1 rounded-full text-zinc-600">
              ⏱ {poll.duration}
            </span>
          </div>

          <h2 className="text-xl font-semibold text-zinc-900 my-6">{poll.question}</h2>

          <div className="space-y-3">
            {poll.answers?.map((answer, index) => {
              const percentage = totalVotes > 0 ? Math.round((poll.votes?.[index] || 0) / totalVotes * 100) : 0;

              return (
                <div key={index} className="">
                  <div
                    className="w-full text-left border border-zinc-300 p-4 bg-zinc-100 cursor-not-allowed"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{answer.name}</span>
                      <span className="text-sm">
                        {poll.votes?.[index] || 0} votes ({percentage}%)
                      </span>
                    </div>
                    {totalVotes > 0 && (
                      <div className="mt-2 bg-zinc-200 h-2 rounded-full overflow-hidden">
                        <div
                          className="h-full transition-all bg-zinc-700"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    )}
                  </div>
                </div>

              );
            })}
            Total Votes: {totalVotes}
          </div>

          <div className="mt-6 p-4 bg-blue-50 border border-blue-300 text-blue-800 rounded">
            ℹ️ This is a read-only view.
          </div>
        </div>

        {link && (
          <div className="mt-8 bg-white border border-zinc-300 p-5 shadow-sm">
            <p className="text-sm text-zinc-600 mb-2">
              Poll Created Successfully
            </p>

            <a
              href={link}
              target="_blank"
              className="text-black underline break-all"
            >
              View Created Poll
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
