import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState, useEffect } from "react";
import {
  useFieldArray,
  useForm,
  type SubmitHandler,
} from "react-hook-form";
import { Navbar } from '../components/Navbar';


export const Route = createFileRoute('/createpoll')({
  component: RouteComponent,
})

const BASE_URL = import.meta.env.VITE_SERVER_URL || "http://localhost:8080";

interface Poll {
  id?: string;
  question: string;
  description?: string;
  title: string;
  visibility: "public" | "private";
  duration: Date;
  answers: {
    name: string;
  }[];
  votes?: number[];
}

function RouteComponent() {
  const navigate = useNavigate();
  const [isPrivate, setIsPrivate] = useState(false);
  const [selectedDuration, setSelectedDuration] = useState("30 Minutes");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [endDateTime, setEndDateTime] = useState<string>("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate({ to: "/" });
    } else {
      setIsAuthenticated(true);
    }
    setIsLoading(false);

    // Initialize with current date/time
    const now = new Date();
    const localDateTime = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16);
    setEndDateTime(localDateTime);
  }, [navigate]);

  const {
    register,
    handleSubmit,
    control,
  } = useForm<Poll>();

  const { fields, append, remove } = useFieldArray({
    control,
    name: "answers",
  });

  const calculateEndTime = (duration: string) => {
    const now = new Date();
    let durationMs = 0;

    switch (duration) {
      case "1 Minutes":
        durationMs = 60 * 1000;
        break;
      case "10 Minutes":
        durationMs = 10 * 60 * 1000;
        break;
      case "15 Minutes":
        durationMs = 15 * 60 * 1000;
        break;
      case "30 Minutes":
        durationMs = 30 * 60 * 1000;
        break;
    }

    const endTime = new Date(now.getTime() + durationMs);
    const localDateTime = new Date(
      endTime.getTime() - endTime.getTimezoneOffset() * 60000
    )
      .toISOString()
      .slice(0, 16);

    return localDateTime;
  };

  // Handle duration button click
  const handleDurationClick = (duration: string) => {
    setSelectedDuration(duration);
    const calculatedEndTime = calculateEndTime(duration);
    setEndDateTime(calculatedEndTime);
  };


  const submit: SubmitHandler<Poll> = async (formData) => {
    const token = localStorage.getItem("token");
    const response = await fetch(`${BASE_URL}api/polls`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
      },
      body: JSON.stringify({
        ...formData,
        visibility: isPrivate ? "private" : "public",
        duration: endDateTime,
      }),
    });

    const data = await response.json();
    if (data.success && data.pollId) {
      navigate({ to: `/polldetails/${data.pollId}` });
    }
  };

  // Toggle Switch Component
  function ToggleSwitch({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
    return (
      <div className="flex items-center gap-3">
        <span className="text-sm font-medium text-zinc-700">{label}</span>
        <button
          type="button"
          onClick={() => onChange(!checked)}
          className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${checked ? "bg-black" : "bg-zinc-300"
            }`}
        >
          <span
            className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${checked ? "translate-x-6" : "translate-x-1"
              }`}
          />
        </button>
        <span className="text-sm text-zinc-600">{checked ? "Private" : "Public"}</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-100/20 space-y-10 pb-14">
      <Navbar />
      <div className="max-w-3xl mx-auto">
        {!isAuthenticated && isLoading && (
          <div className="text-center py-20">
            <p className="text-zinc-600">Loading...</p>
          </div>
        )}

        {!isAuthenticated && !isLoading && (
          <div className="text-center py-20">
            <p className="text-red-600 text-lg">Please sign in to create polls.</p>
          </div>
        )}

        {isAuthenticated && (
          <>
            <div className="mb-8">
              <h1 className="text-4xl font-bold text-zinc-900">
                Live Polling
              </h1>
              <p className="text-zinc-600 mt-2">
                Create and share live polls with your audience.
              </p>
            </div>

            <form
              onSubmit={handleSubmit(submit)}
              className="space-y-6"
            >

              <div className="bg-white border border-zinc-300 p-6 shadow-sm">
                <h2 className="text-xl font-semibold text-zinc-900 mb-5">
                  Poll Details
                </h2>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 mb-2">
                      Title <span className='text-black'>*</span>
                    </label>

                    <input
                      type="text"
                      {...register("title", { required: true, minLength: 4, maxLength: 100 })}
                      placeholder="Enter poll title"
                      className="w-full border border-zinc-300 px-4 py-3 outline-none focus:border-black bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-zinc-700 mb-2">
                      Description
                    </label>

                    <textarea
                      {...register("description", { required: false, maxLength: 500 })}
                      rows={4}
                      placeholder="Write short description..."
                      className="w-full border border-zinc-300 px-4 py-3 outline-none focus:border-black resize-none bg-white"
                    />
                  </div>


                </div>
              </div>

              <div className="bg-white border border-zinc-300 p-6 shadow-sm">
                <h2 className="text-xl font-semibold text-zinc-900 mb-5">
                  Poll Settings
                </h2>

                <div className="space-y-6">
                  <div>
                    <ToggleSwitch
                      label="Visibility:"
                      checked={isPrivate}
                      onChange={setIsPrivate}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-zinc-700 mb-3">
                      Duration<span className='text-black'>*</span>
                    </label>
                    <div className="space-y-3">
                      <div className="flex flex-wrap gap-2">
                        {["1 Minutes", "10 Minutes", "15 Minutes", "30 Minutes"].map(
                          (duration) => (
                            <button
                              key={duration}
                              type="button"
                              onClick={() => handleDurationClick(duration)}
                              className={`px-4 py-2 border transition ${selectedDuration === duration
                                ? "bg-black text-white border-black"
                                : "border-zinc-300 text-zinc-700 hover:border-black"
                                }`}
                            >
                              {duration}
                            </button>
                          )
                        )}
                      </div>
                      <div>
                        <label className="block text-xs text-zinc-600 mb-1">
                          Poll End Date & Time
                        </label>
                        <input
                          type="datetime-local"
                          value={endDateTime}
                          {...register("duration", { required: true, onChange: (e) => setEndDateTime(e.target.value) })}
                          className="w-full border-2 border-zinc-300 px-4 py-3 outline-none
                           focus:border-black focus:bg-blue-50 transition bg-white" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-zinc-300 p-6 shadow-sm space-y-4">
                <div>
                  <label className="block text-md font-medium text-zinc-700 mb-2">
                    Question<span className='text-black'>*</span>
                  </label>

                  <input
                    placeholder="Enter your question"
                    {...register("question", { required: true, minLength: 4, maxLength: 50 })}
                    className="w-full border border-zinc-300 px-4 py-3 outline-none focus:border-black bg-white"
                  />
                </div>
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-md font-semibold text-zinc-900">
                    Poll Answers
                  </h2>

                  <button
                    type="button"
                    onClick={() => append({ name: "" })}
                    className="border border-black px-4 py-2 text-sm hover:bg-black hover:text-white transition"
                  >
                    Add Answer
                  </button>
                </div>

                <div className="space-y-4">
                  {fields.map((field, index) => (
                    <div
                      key={field.id}
                      className="flex gap-3 items-center"
                    >
                      <input
                        placeholder={`Answer ${index + 1}`}
                        {...register(`answers.${index}.name`)}
                        className="flex-1 border border-zinc-300 px-4 py-3 outline-none focus:border-black bg-white"
                      />

                      <button
                        type="button"
                        onClick={() => remove(index)}
                        className="border border-red-500 text-red-500 px-4 py-3 hover:bg-red-500 hover:text-white transition"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="bg-black text-white px-8 py-3 hover:opacity-90 transition"
                >
                  Create Poll
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
