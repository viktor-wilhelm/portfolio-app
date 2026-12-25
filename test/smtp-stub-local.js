/* Manual local testing: prints the mail to the terminal, nothing is sent. */
export const WorkerMailer = {
  async send(_config, mail) {
    console.log("[SMTP stub] mail to owner:", JSON.stringify(mail, null, 2));
  },
};
