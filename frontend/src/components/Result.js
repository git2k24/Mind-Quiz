import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getResultById, handleApiError } from "../services/api"; // Import handleApiError for consistency

const Result = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResult = async () => {
      try {
        const res = await getResultById(id);
        // --- FIX #1: The actual result data is in res.data ---
        if (res.data) {
          setResult(res.data);
        }
      } catch (err) {
        console.error("Failed to fetch result", err);
        handleApiError(err); // Use the central error handler
      } finally {
        setLoading(false);
      }
    };
    fetchResult();
  }, [id]);

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading your score...</p>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="empty-state">
        <div className="empty-icon">❌</div>
        <p className="empty-text">Result not found.</p>
      </div>
    );
  }

  // --- FIX #2: Correctly reference the data properties ---
  return (
    <div className="result-card bg-white max-w-lg mx-auto mt-10 p-8 rounded-xl shadow-lg text-center">
      <h1 className="text-3xl font-bold text-gray-800 mb-2">🎉 Quiz Completed!</h1>
      <p className="text-gray-500 mb-6">Here's how you did on the "{result.quiz?.title}" quiz.</p>

      <div className="score-display text-7xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-500 to-purple-600 my-6">
        {result.score}
        <span className="text-3xl">%</span>
      </div>
      
      <div className="text-lg text-gray-700 mb-8">
        You scored <strong>{result.correctAnswers}</strong> out of <strong>{result.totalQuestions}</strong> questions correctly.
      </div>
      
      {/* Updated Stats Display */}
      <div className="result-stats flex justify-around p-4 bg-gray-100 rounded-lg">
        <div className="stat-item">
          <div className="stat-value text-2xl font-semibold text-green-600">{result.correctAnswers}</div>
          <div className="stat-label text-sm text-gray-600">Correct</div>
        </div>
        <div className="stat-item">
          <div className="stat-value text-2xl font-semibold text-red-600">
            {/* Calculate wrong answers */}
            {result.totalQuestions - result.correctAnswers}
          </div>
          <div className="stat-label text-sm text-gray-600">Wrong</div>
        </div>
        <div className="stat-item">
          <div className="stat-value text-2xl font-semibold text-blue-600">
            {/* 'score' is already the percentage */}
            {result.score}%
          </div>
          <div className="stat-label text-sm text-gray-600">Percentage</div>
        </div>
      </div>

      <button
        className="btn btn-primary btn-block mt-8 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg shadow-md transition duration-300"
        onClick={() => navigate("/my-results")}
      >
        📊 View All My Results
      </button>
    </div>
  );
};

export default Result;