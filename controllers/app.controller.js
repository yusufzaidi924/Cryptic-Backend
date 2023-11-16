import {
  STATUS_CODES,
  cookieAttributeForJwtToken,
  dbErrorCodes,
  userAuthRequiredFields,
  userLoginRequiredFields,
  resendCodeRequiredFields,
  verifyCodeRequiredFields,
  saveAuthDetailRequiredFields,
  generateCallTokenFields,
  recentSetUsersFields,
  saveTransactionFields,
  sendReferralCodeFields,
  addNewCardFields,
  addNewBankFields
} from '../helpers/constants.js'
import { AppError } from '../helpers/error.js'
import crypto from 'crypto'

import {
  isAvailable,
  saveCookie,
  sendResponse,
  validate
} from '../helpers/utils.js'
import { AuthService } from '../services/auth.service.js'
import { sendOtpCode, sendReferralCode } from '../services/sms.service.js'

import pkg from 'agora-access-token';
import { TransactionModel } from '../models/transaction.model.js'
import { CardModel } from '../models/card.model.js'
import { BankModel } from '../models/bank.model.js'
import apn from 'apn';
const { RtcTokenBuilder, RtcRole, RtmTokenBuilder, RtmRole } = pkg;

export class AppController {
  /************************************************
   * @Desc Send iOS Call Request using VoIP and APN
   */
  static async sendiOSCallRequest(req, res, next) {
    const { body: requestBody } = req;
    const { deviceToken } = requestBody

    var options = {
      token: {
        key: "path/to/APNsAuthKey_XXXXXXXXXX.p8",
        keyId: "key-id",
        teamId: "developer-team-id"
      },
      production: false
    };

    var apnProvider = new apn.Provider(options);

    var note = new apn.Notification();

    note.expiry = Math.floor(Date.now() / 1000) + 3600; // Expires 1 hour from now.
    note.badge = 3;
    // note.sound = "ping.aiff";
    note.alert = "\uD83D\uDCE7 \u2709 Call Request!";
    note.payload = { 'messageFrom': 'John Appleseed' };
    note.topic = "com.criptyc.transfer";

  }



  /*********************
   * @Auth: geniusdev0813@gmail.com
   * @Date: 2023.10.16
   * @Desc: Generate Argora Call Token
   */
  static async generateCallToken(req, res, next) {
    const { body: requestBody } = req

    console.log('-------------- GENERATE CALL TOKEN -------------')
    console.log(requestBody)
    const allFieldsArePresent = isAvailable(
      requestBody,
      Object.values(generateCallTokenFields)
    )

    if (!allFieldsArePresent) {
      return next(
        new AppError('Some fields are missing', STATUS_CODES.BAD_REQUEST)
      )
    }

    const APP_ID = process.env.AGORA_APPID
    const APP_CERTIFICATE = process.env.AGORA_CERTIFICATE
    console.log("🎉 =======> Agora APPID, APP_CERTIFICATE:", APP_ID, APP_CERTIFICATE);
    // set response header
    res.header('Access-Control-Allow-Origin', '*');

    const { channelId, uid, role, tokentype } = requestBody


    // get channel name
    const channelName = channelId;
    const intUID = parseInt(uid);
    let joinRole;
    if (role === 'publisher') {
      joinRole = RtcRole.PUBLISHER;
    } else if (role === 'audience') {
      joinRole = RtcRole.SUBSCRIBER
    } else {
      return next(
        new AppError(
          'Role is incorrect',
          STATUS_CODES.INTERNAL_SERVER_ERROR,
          ''
        )
      )
    }

    // calculate privilege expire time
    const expirationTimeInSeconds = 3600 * 1 // 1hour
    const currentTime = Math.floor(Date.now() / 1000);
    const privilegeExpireTime = currentTime + expirationTimeInSeconds;

    // build the token
    let token;

    try {
      if (tokentype === 'userAccount') {
        token = RtcTokenBuilder.buildTokenWithAccount(APP_ID, APP_CERTIFICATE, channelName, intUID, joinRole, privilegeExpireTime);
      } else if (tokentype === 'uid') {
        token = RtcTokenBuilder.buildTokenWithUid(APP_ID, APP_CERTIFICATE, channelName, intUID, joinRole, privilegeExpireTime);
      } else {
        return next(
          new AppError(
            'token type is invalid',
            STATUS_CODES.INTERNAL_SERVER_ERROR,
            ''
          )
        )
      }

      console.log('👌👌👌 Token ------>', token);
      return sendResponse(
        res,
        STATUS_CODES.SUCCESSFULLY_CREATED,
        'Call token is generated successfully',
        {
          token: token
        }
      )

    } catch (error) {
      return next(
        new AppError(
          'Could not generate token',
          STATUS_CODES.INTERNAL_SERVER_ERROR,
          ''
        )
      )
    }
  }

  /*******************************
 * @Auth: geniusdev0813@gmail.com
 * @Date: 2023.10.24
 * @Desc: Get Recent Transaction User
 */
  static async getRecentSentUsers(req, res, next) {
    const { body: requestBody } = req;
    console.log("----------- GET RECENT SENT USERS -----------");
    console.log(requestBody);
    const allFieldsArePresent = isAvailable(
      requestBody,
      Object.values(recentSetUsersFields)
    );

    if (!allFieldsArePresent)
      return next(
        new AppError("Some field is missing", STATUS_CODES.BAD_REQUEST)
      );

    const { uid, count } = requestBody;


    try {
      const users = await TransactionModel.getRecentSentUsers(uid, count);

      // if (!users.length)
      //   return next(new AppError("No users found", STATUS_CODES.NOT_FOUND));

      return sendResponse(
        res,
        STATUS_CODES.OK,
        "All users fetched successfully",
        users
      );
    } catch (error) {
      return next(
        new AppError(
          error.message || "Internal Server Error",
          error.status || STATUS_CODES.INTERNAL_SERVER_ERROR,
          error.response || error
        )
      );
    }
  }


  /*******************************
 * @Auth: geniusdev0813@gmail.com
 * @Date: 2023.10.24
 * @Desc: Save Transaction
 */
  static async saveTransaction(req, res, next) {
    const { body: requestBody } = req;
    console.log("----------- GET RECENT SENT USERS -----------");
    console.log(requestBody);
    const allFieldsArePresent = isAvailable(
      requestBody,
      Object.values(saveTransactionFields)
    );

    if (!allFieldsArePresent)
      return next(
        new AppError("Some field is missing", STATUS_CODES.BAD_REQUEST)
      );



    try {
      const users = await TransactionModel.saveTransaction(requestBody);

      // if (!users.length)
      //   return next(new AppError("No users found", STATUS_CODES.NOT_FOUND));

      return sendResponse(
        res,
        STATUS_CODES.OK,
        "Saved transaction successfully",
        users
      );
    } catch (error) {
      return next(
        new AppError(
          error.message || "Internal Server Error",
          error.status || STATUS_CODES.INTERNAL_SERVER_ERROR,
          error.response || error
        )
      );
    }
  }

  /*******************************
  * @Auth: geniusdev0813@gmail.com
  * @Date: 2023.11.1
  * @Desc: Send Referral Code
  */
  static async sendReferralCode(req, res, next) {
    const { body: requestBody } = req;
    console.log("----------- SEND REFERRAL CODE -----------");
    console.log(requestBody);
    const allFieldsArePresent = isAvailable(
      requestBody,
      Object.values(sendReferralCodeFields)
    );

    if (!allFieldsArePresent)
      return next(
        new AppError("Some field is missing", STATUS_CODES.BAD_REQUEST)
      );

    const { phone, code, fromName, fromPhone } = requestBody;

    try {
      const users = sendReferralCode(phone, fromName, fromPhone, code);

      // if (!users.length)
      //   return next(new AppError("No users found", STATUS_CODES.NOT_FOUND));

      return sendResponse(
        res,
        STATUS_CODES.OK,
        "Sent referral code successfully",
        users
      );
    } catch (error) {
      return next(
        new AppError(
          error.message || "Internal Server Error",
          error.status || STATUS_CODES.INTERNAL_SERVER_ERROR,
          error.response || error
        )
      );
    }
  }


  /*******************************
 * @Auth: geniusdev0813@gmail.com
 * @Date: 2023.11.1
 * @Desc: Add New Card
 */
  static async addNewCard(req, res, next) {
    const { body: requestBody } = req;
    console.log("----------- ADD NEW CARD -----------");
    console.log(requestBody);
    const allFieldsArePresent = isAvailable(
      requestBody,
      Object.values(addNewCardFields)
    );

    if (!allFieldsArePresent)
      return next(
        new AppError("Some field is missing", STATUS_CODES.BAD_REQUEST)
      );



    try {
      const exist = await CardModel.checkCardExists(requestBody.userId, requestBody.card_number);
      if (exist) {
        return next(
          new AppError("Card number is already exist!", STATUS_CODES.INTERNAL_SERVER_ERROR)
        );
      }
      const card = await CardModel.addNewCard(requestBody);

      // if (!users.length)
      //   return next(new AppError("No users found", STATUS_CODES.NOT_FOUND));

      return sendResponse(
        res,
        STATUS_CODES.OK,
        "Saved bank successfully",
        card
      );
    } catch (error) {
      return next(
        new AppError(
          error.message || "Internal Server Error",
          error.status || STATUS_CODES.INTERNAL_SERVER_ERROR,
          error.response || error
        )
      );
    }
  }




  /*******************************
 * @Auth: geniusdev0813@gmail.com
 * @Date: 2023.11.1
 * @Desc: Add New Bank
 */
  static async addNewBank(req, res, next) {
    const { body: requestBody } = req;
    console.log("----------- ADD NEW BANK -----------");
    console.log(requestBody);
    const allFieldsArePresent = isAvailable(
      requestBody,
      Object.values(addNewBankFields)
    );

    if (!allFieldsArePresent)
      return next(
        new AppError("Some field is missing", STATUS_CODES.BAD_REQUEST)
      );



    try {
      const exist = await BankModel.checkBankExists(requestBody.userId, requestBody.account_number);
      if (exist) {
        return next(
          new AppError("Bank is already exist!", STATUS_CODES.INTERNAL_SERVER_ERROR)
        );
      }
      const card = await BankModel.addNewBank(requestBody);

      // if (!users.length)
      //   return next(new AppError("No users found", STATUS_CODES.NOT_FOUND));

      return sendResponse(
        res,
        STATUS_CODES.OK,
        "Saved bank successfully",
        card
      );
    } catch (error) {
      return next(
        new AppError(
          error.message || "Internal Server Error",
          error.status || STATUS_CODES.INTERNAL_SERVER_ERROR,
          error.response || error
        )
      );
    }
  }



}
