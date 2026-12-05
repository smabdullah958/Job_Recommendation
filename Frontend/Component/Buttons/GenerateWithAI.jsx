
const GenerateWithAI = ({ type, content }) => (
  <button
    type="button"
    data-generation-type={type}
    data-content={content}
    className="mt-3 bg-indigo-500 text-white px-4 py-2 rounded-lg hover:bg-indigo-600 duration-300 w-fit"
  >
    Improve with AI
  </button>
);

export default GenerateWithAI;
