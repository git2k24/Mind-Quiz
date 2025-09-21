// frontend/src/components/MyResults.js

import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom"; // Import Link for future use
import { getMyResults, handleApiError } from "../services/api";

const MyResults = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const res = await getMyResults();
        // --- FIX: The actual data is the array inside res.data ---
        if (res.data) {
          setResults(res.data);
        }
      } catch (err) {
        console.error("Failed to fetch results", err);
        handleApiError(err);
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, []);

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">📊 My Quiz Results</h1>

      {loading ? (
        <div className="text-center p-8">
          <p>Loading results...</p>
        </div>
      ) : results.length === 0 ? (
        <div className="bg-white p-8 rounded-lg shadow-md text-center">
          <div className="text-5xl mb-4">😅</div>
          <p className="text-xl text-gray-700">You haven’t taken any quizzes yet.</p>
          <Link to="/dashboard" className="btn btn-primary bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg shadow-md transition duration-300 mt-6 inline-block">
            Find a Quiz to Take
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {results.map((result) => (
            <div key={result._id} className="result-card bg-white p-6 rounded-lg shadow-md border border-gray-200 flex flex-col justify-between">
              <div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">{result.quiz?.title || "Quiz Title Not Available"}</h3>
                <p className="text-gray-600 mb-4">
                  Score: <span className="font-bold text-2xl text-blue-600">{result.score}%</span>
                </p>
                <p className="text-sm text-gray-500">
                  ({result.correctAnswers} / {result.totalQuestions} correct)
                </p>
              </div>
              <div className="text-xs text-gray-400 mt-4 pt-4 border-t border-gray-100">
                Taken on:{" "}
                {new Date(result.attemptedAt).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyResults;