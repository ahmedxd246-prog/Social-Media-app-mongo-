import EventEmitter from "events";
import { sendEmails, subject } from "./sendEmail.js";
import { customAlphabet } from "nanoid";
import { hash } from "../hashing/hash.js";
import { UserModel } from "../../DB/Models/user.model.js";
import { template } from "./generateHtml.js";
import * as dbservice from "../../DB/dbservice.js";
const emailEvent = new EventEmitter();

emailEvent.on("sendEmail", async (email, userName, id) => {
  await sendCode({
    data: { email, userName, id },
    subjectType: subject.Register,
  });
});

emailEvent.on("resetPassword", async (email, userName, id) => {
  await sendCode({
    data: { email, userName, id },
    subjectType: subject.resetPassword,
  });
});

emailEvent.on("updateEmail", async (email, userName, id) => {
  await sendCode({
    data: { email, userName, id },
    subjectType: subject.updateEmail,
  });
});

export const sendCode = async ({
  data = {},
  subjectType = subject.Register,
}) => {
  const { userName, email, id } = data;
  const Otp = customAlphabet("0123456789", 6)();
  const hashOtp = hash({ plainText: Otp, saltRound: process.env.SALT_ROUNDS });

  let updatedData = {};

  switch (subjectType) {
    case subject.Register:
      updatedData = { confirmEmailOtp: hashOtp };
      break;
    case subject.resetPassword:
      updatedData = { forgetPasswordOtp: hashOtp };
      break;
    case subject.updateEmail:
      updatedData = { tempEmailOtp: hashOtp };
      break;
    default:
      break;
  }
  console.log(updatedData);

  await dbservice.updateOne({
    model: UserModel,
    filter: { _id: id },
    data: updatedData,
  });
  const issent = await sendEmails({
    to: email,
    subject: subjectType,
    html: template(userName, Otp, subjectType),
  });
};

export default emailEvent;
