import { useParams } from "react-router-dom";
import MDElement from "./MDElement";

// Renders any pbot-static markdown file by path: /docs/HowTo/Register.md -> pbot-static/HowTo/Register.md
const DocPage = () => {
    const params = useParams();
    return <MDElement path={params["*"]} />;
};

export default DocPage;
