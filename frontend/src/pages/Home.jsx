import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import NewStock from "../components/Home/newstock";
import randomsection from "../components/Home/randomsubcategroy";
function Home() {
  const navigate = useNavigate();

  useEffect(() => {
    const role = localStorage.getItem("role");
    console.log(role);
    

    if (role === "admin") {
      navigate("/admin/dashboard");
    } else if (role === "staff") {
      navigate("/staff-dashboard");
    }
  }, [navigate]);

  return (
    <>
      <div className="min-h-screen bg-black text-white">
        <h1 className="text-center pt-20 text-3xl">Welcome Customer 👋</h1>
      </div>
      <NewStock />
      <div className="min-h-screen bg-black text-white">
        <h1 className="text-center pt-20 text-3xl">hii guyss
          
        </h1>
      </div>
<randomsection/>
    </>
  );
}

export default Home;
