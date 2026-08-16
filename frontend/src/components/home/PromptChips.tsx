const prompts = ["Housing", "Libraries", "Food Pantries"];

export default function PromptChips() {
  return (
    <section className="mx-auto flex max-w-6xl flex-wrap justify-center gap-3 px-6 py-10">
      {prompts.map((prompt) => (
        <button
          key={prompt}
          type="button"
          className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:border-blue-200 hover:text-blue-700"
        >
          {prompt}
        </button>
      ))}
    </section>
  );
}
