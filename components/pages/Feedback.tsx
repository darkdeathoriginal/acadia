"use client";

import React, { useEffect, useState } from "react";
import cookie from "js-cookie";
import PageHeader, { PageBody } from "../PageHeader";
import { fillFeedback, delCookie } from "@/utils/helpers";
import Spinner from "../spinner";
import Button from "../ui/Button";
import { Select, TextArea } from "../ui/Field";
import Card from "../ui/Card";
import Notice from "../ui/Notice";

const remarks = [
  { name: "Average", code: "2727643000027208373" },
  { name: "Excellent", code: "2727643000027208389" },
  { name: "Good", code: "2727643000027208377" },
  { name: "Poor", code: "2727643000027208369" },
  { name: "Very Good", code: "2727643000027208385" },
];

const useFetch = (url) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(url);
        if (!response.ok) throw new Error("Network response was not ok");
        const result = await response.json();
        setData(result);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [url]);

  return { data, loading, error };
};

export default function Feedback() {
  const { data, loading, error: fetchError } = useFetch("/api/feedback");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [selectedRemark, setSelectedRemark] = useState("");
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);

    try {
      const token = cookie.get("token") || "";
      const model = data?.data?.MODEL;
      const record = data?.data?.RECORD;

      if (!model || !record) {
        throw new Error("Missing required data for submission");
      }
      const feedbackData = fillFeedback(
        record,
        token,
        model,
        comment,
        selectedRemark,
      );

      const response = await fetch("/api/feedback", {
        method: "POST",
        body: JSON.stringify({ data: feedbackData }),
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error("Unauthorized");
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      setSubmitted(true);
    } catch (error) {
      console.error("Error submitting feedback:", error);
      if (error.message === "Unauthorized") {
        setSubmitError("Oops! Your session has expired. Please login again.");
        setTimeout(() => {
          delCookie();
          window.location.href = `/login?redirect=${encodeURIComponent(
            window.location.pathname,
          )}`;
        }, 3000);
      } else {
        setSubmitError(
          "An error occurred while submitting feedback. Please try again.",
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (submitted) {
      const timer = setTimeout(() => (window.location.href = "/"), 3000);
      return () => clearTimeout(timer);
    }
  }, [submitted]);

  return (
    <>
      <PageHeader title="Auto feedback" />
      <PageBody className="-mt-16">
        <Card className="flex max-w-xl flex-col gap-6 p-6">
          {(fetchError || submitError) && (
            <Notice tone="error" title="Something went wrong">
              <p>{fetchError || submitError}</p>
            </Notice>
          )}

          {loading && <Spinner text="Checking your feedback status" />}

          {(data?.isCompleted || submitted) && (
            <Notice title={submitted ? "Feedback submitted" : "All done"}>
              <p>
                {submitted
                  ? "Taking you back to Today."
                  : "You’ve already submitted feedback."}
              </p>
            </Notice>
          )}

          {!loading && !fetchError && !data?.isCompleted && !submitted && (
            <>
              <p className="text-fg-2">
                Fills in the{" "}
                <a
                  href="https://academia.srmist.edu.in/#Course_Feedback"
                  target="_"
                  className="font-medium text-accent underline"
                >
                  Academia course feedback
                </a>{" "}
                form for every subject at once.
              </p>
              <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                <Select
                  label="Remark"
                  value={selectedRemark}
                  onChange={(e) => setSelectedRemark(e.target.value)}
                  required={false}
                  disabled={submitting}
                >
                  <option value="">Random</option>
                  {remarks.map((remark) => (
                    <option key={remark.code} value={remark.code}>
                      {remark.name}
                    </option>
                  ))}
                </Select>
                <TextArea
                  label="Comment"
                  name="comment"
                  rows={4}
                  placeholder="Sent with every subject"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  required
                />
                <Button type="submit" loading={submitting}>
                  {submitting ? "Submitting" : "Submit feedback"}
                </Button>
              </form>
            </>
          )}
        </Card>
      </PageBody>
    </>
  );
}
