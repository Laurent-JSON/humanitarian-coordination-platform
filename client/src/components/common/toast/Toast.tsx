import React from "react";
import { useTimeout } from "../../../hooks/useTimeout";
import { 
  CheckCircle2,
  AlertCircle, 
  AlertTriangle, 
  Info,
  X 
} from "lucide-react";
import "../../../assets/styles/toast.css";

interface ToastProps {
  type?: "success" | "error" | "warning" | "info";
  close: () => void;
  children: React.ReactNode;
}

export const Toast: React.FC<ToastProps> = (props) => {
  useTimeout(props.close, 7000);
  
  let IconComponent: React.ReactNode;
  let title: string;

  switch (props.type) {
    case "success":
      IconComponent = <CheckCircle2 className="toast-icon" />;
      title = "Success";
      break;
    case "error":
      IconComponent = <AlertCircle className="toast-icon" />;
      title = "Error";
      break;
    case "warning":
      IconComponent = <AlertTriangle className="toast-icon" />;
      title = "Warning";
      break;
    case "info":
      IconComponent = <Info className="toast-icon" />;
      title = "Info";
      break;
    default:
      IconComponent = <CheckCircle2 className="toast-icon" />;
      title = "Success";
  }

  return (
    <div className={`toast ${props.type || "success"}`}>
      <div className="toast-icon-container">
        {IconComponent}
      </div>
      <div className="content">
        <div className="title">{title}</div>
        <span>{props.children}</span>
      </div>
      <button className="toast-close-button" onClick={props.close}>
        <X className="toast-close-icon" />
      </button>
    </div>
  );
};
