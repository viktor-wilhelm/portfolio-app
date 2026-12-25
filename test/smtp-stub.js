/* Test replacement for worker-mailer: hands the mail to the test instead of an SMTP server. */
export const WorkerMailer = {
  async send(_config, mail) {
    const response = await fetch("http://smtp.stub/send", { method: "POST", body: JSON.stringify(mail) });
    if (!response.ok) throw new Error("stubbed SMTP failure");
  },
};
