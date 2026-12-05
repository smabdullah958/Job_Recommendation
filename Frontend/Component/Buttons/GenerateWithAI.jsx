
"use client";

import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import ButtonLoader from "@/Component/Loader/ButtonLoader";
import improveWithAI from "@/Libraries/Thuncks/Resume/ImproveWithAI";

const GenerateWithAI = ({ slug, type, content, fieldName, onGenerated }) => {
  const dispatch = useDispatch();
  const { loading, activeFieldName } = useSelector(
    (state) => state.ImproveWithAISlice,
  );
  const remainingCalls = useSelector((state) => state.GlobalSlice.remainingCalls);
  const isLoading = loading && activeFieldName === fieldName;
  const isDisabled = loading || remainingCalls === 0 || !content?.trim();

  const handleGenerate = async () => {
    if (!content?.trim()) {
      toast.error("Add some content before asking AI to improve it.");
      return;
    }

    try {
      const response = await dispatch(
        improveWithAI({ slug, type, content, fieldName }),
      ).unwrap();
      const generatedContent = response?.generatedContent;

      if (
        typeof generatedContent !== "string" ||
        generatedContent.trim().length === 0
      ) {
        toast.error(
          "AI is currently under heavy load. Please try again after some time.",
        );
        return;
      }

      onGenerated?.(generatedContent);
    } catch (error) {
      toast.error(
        typeof error?.message === "string"
          ? error.message
          : " Please try again later.",
      );
    }
  };

  return (
    <button
      type="button"
      onClick={handleGenerate}
      disabled={isDisabled}
      className={`mt-3 bg-indigo-500 text-white px-4 py-2 rounded-lg duration-300 w-fit ${
        isDisabled
          ? "opacity-50 cursor-not-allowed"
          : "hover:bg-indigo-600"
      }`}
    >
      {isLoading ? <ButtonLoader /> : "Improve with AI"}
    </button>
  );
};

export default GenerateWithAI;
