import {
  STATUS_CODES,
  cookieAttributeForJwtToken,
  dbErrorCodes,
  userAuthRequiredFields,
  userLoginRequiredFields,
  resendCodeRequiredFields,
  verifyCodeRequiredFields,
  saveAuthDetailRequiredFields,
  generateCallTokenFields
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
import { sendOtpCode } from '../services/sms.service.js'

import pkg from 'agora-access-token';
const {RtcTokenBuilder, RtcRole} = pkg;

export class AppController {
  /*********************
   * @Auth: geniusdev0813@gmail.com
   * @Date: 2023.10.16
   * @Desc: Generate Argora Call Token
   */
  static async generateCallToken (req, res, next) {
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

    const { channelId, uid, role } = requestBody

    const appId = process.env.AGORA_APPID
    const appCertificate = process.env.AGORA_CERTIFICATE
    const channelName = channelId
    // get role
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

    const expirationTimeInSeconds = 3600 * 1 // 1hour
    const currentTimestamp = Math.floor(Date.now() / 1000)
    const privilegeExpiredTs = currentTimestamp + expirationTimeInSeconds

    if (channelName === undefined || channelName === null) {
      return next(
        new AppError(
          'Channel name is required',
          STATUS_CODES.INTERNAL_SERVER_ERROR,
          ''
        )
      )
    }
    console.log(appId, appCertificate, channelName, uid, joinRole, privilegeExpiredTs);

    try {
      const _token = RtcTokenBuilder.buildTokenWithUid(
        appId,
        appCertificate,
        channelName,
        uid,
        joinRole,
        privilegeExpiredTs
      )
      console.log('👌👌👌 Token ------>', _token);
      return sendResponse(
        res,
        STATUS_CODES.SUCCESSFULLY_CREATED,
        'Call token is generated successfully',
        {
          token: _token
        }
      )
    } catch (err) {
      return next(
        new AppError(
          'Could not generate token',
          STATUS_CODES.INTERNAL_SERVER_ERROR,
          ''
        )
      )
    }
  }
}
