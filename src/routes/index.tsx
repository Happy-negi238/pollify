import { createFileRoute } from '@tanstack/react-router'
import { Navbar } from '../components/Navbar';

export const Route = createFileRoute('/')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className="min-h-screen bg-zinc-100/30 text-black">
      <Navbar/>

      <section className="max-w-7xl mx-auto px-6 py-20 grid lg:grid-cols-2 gap-14 items-center">
        <div>
          <p className="uppercase tracking-widest text-sm text-zinc-500 mb-4">
            Real Time Polling Platform
          </p>

          <h2 className="text-5xl md:text-6xl font-bold tracking-tight leading-tight mb-6">
            Create Live Polls
            <br />
            In Seconds.
          </h2>

          <p className="text-zinc-600 text-lg leading-8 max-w-xl mb-8">
            Build public or private polls, collect live responses,
            and share results instantly with your audience.
          </p>
        </div>

        <div className="bg-white border border-zinc-300 shadow-sm">
          <div className="border-b border-zinc-300 px-6 py-5">
            <p className="text-sm text-zinc-500 uppercase tracking-wide mb-2">
              Live Preview
            </p>

            <h3 className="text-2xl font-bold">
              Which frontend framework do you prefer?
            </h3>
          </div>

          <div className="p-6 space-y-4">
            {["React", "Vue", "Angular", "Svelte"].map((item, index) => (
              <div
                key={index}
                className="border border-zinc-300 p-4 flex items-center justify-between"
              >
                <button className="border border-black px-5 py-2 hover:bg-black hover:text-white transition">
                  {item}
                </button>

                <span className="font-semibold text-zinc-700">
                  {Math.floor(Math.random() * 100)} votes
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-zinc-300 px-6 py-5 flex items-center justify-between">
            <div>
              <p className="text-sm text-zinc-500">
                Total Responses
              </p>

              <p className="text-2xl font-bold">245</p>
            </div>

            <div className="text-sm text-zinc-500">
              Live Results
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 pb-20">
        <div className="grid md:grid-cols-3 gap-6">

          <div className="bg-white border border-zinc-300 p-8 shadow-sm">
            <h3 className="text-xl font-semibold mb-4">
              Real-Time Results
            </h3>

            <p className="text-zinc-600 leading-7">
              Watch votes update instantly as users participate in your polls.
            </p>
          </div>

          <div className="bg-white border border-zinc-300 p-8 shadow-sm">
            <h3 className="text-xl font-semibold mb-4">
              Public & Private Polls
            </h3>

            <p className="text-zinc-600 leading-7">
              Control who can access your polls with visibility settings.
            </p>
          </div>

          <div className="bg-white border border-zinc-300 p-8 shadow-sm">
            <h3 className="text-xl font-semibold mb-4">
              Share Anywhere
            </h3>

            <p className="text-zinc-600 leading-7">
              Generate shareable links and collect responses from anyone.
            </p>
          </div>
        </div>
      </section>

      <section className="border-t border-zinc-300 bg-white">
        <div className="max-w-5xl mx-auto px-6 py-20 text-center">
          <h2 className="text-4xl font-bold mb-5">
            Start Creating Polls Today
          </h2>

          <p className="text-zinc-600 text-lg mb-8 max-w-2xl mx-auto leading-8">
            Create engaging live polls for classrooms, meetings,
            communities, and events.
          </p>

          <button className="bg-black text-white px-10 py-4 font-medium hover:opacity-90 transition">
            Create Your First Poll
          </button>
        </div>
      </section>
    </div>
  );
}
