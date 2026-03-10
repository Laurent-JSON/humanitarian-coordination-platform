import React from "react";
import { Link } from "react-router-dom";
import svg404 from "../../../assets/images/404.svg";

const PageNotFound = () => {
  return (
    <div className="h-screen flex flex-col justify-center items-center px-4 text-center overflow-hidden">
      <img
        src={svg404}
        alt="404 Not Found"
        className="w-[40vw] h-[50vh] object-contain"
      />
      <div className="mt-6">
        <h5 className="text-xl font-semibold text-gray-800">
          This page is not available
        </h5>
        <p className="text-gray-500 mt-2">
          The link may be broken or the page may have been removed.
        </p>
        <Link
          to="/dashboard/"
          className="inline-block mt-6 px-6 py-2 border border-indigo-600 text-indigo-600 rounded-full hover:bg-indigo-600 hover:text-white transition duration-300"
        >
          Go to the Home Page
        </Link>
      </div>
    </div>
  );
};

export default PageNotFound;
