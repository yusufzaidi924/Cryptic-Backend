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
import pkg from 'agora-token'
const { RtcRole, RtcTokenBuilder } = pkg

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

    const { channelId, uid } = requestBody

    const appId = process.env.AGORA_APPID
    const appCertificate = process.env.AGORA_CERTIFICATE
    const channelName = channelId
    const userID = uid || 0
    const role = RtcRole.PUBLISHER

    const expirationTimeInSeconds = 3600 * 2 // 1hour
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

    try {
      const _token = RtcTokenBuilder.buildTokenWithUid(
        appId,
        appCertificate,
        channelName,
        userID,
        role,
        privilegeExpiredTs
      )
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
