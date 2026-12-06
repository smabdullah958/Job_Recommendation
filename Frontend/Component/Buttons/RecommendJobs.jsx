"use client";

const RecommendJobs = ({ role, experience, skills }) => {
  const handleRecommendJobs = () => {
    const skillsText = Array.isArray(skills) ? skills.join(", ") : skills;

    window.alert(
      `Role: ${role || "Not provided"}\nExperience: ${experience || "Not provided"}\nSkills: ${skillsText || "Not provided"}`,
    );
  };

  return (
    <button
      type="button"
      onClick={handleRecommendJobs}
      className="mt-6 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
    >
      Recommend Jobs
    </button>
  );
};

export default RecommendJobs;
