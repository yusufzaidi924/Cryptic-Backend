// different http status codes to be used as part of the response
export const STATUS_CODES = {
  OK: 200,
  SUCCESSFULLY_CREATED: 200,
  REDIRECT: 302,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500
}

// the mandatory fields during user auth
export const userLoginRequiredFields = {
  PHONE: 'phone',
  PASSWORD: 'password'
}

// the mandatory fields during user auth
export const userAuthRequiredFields = {
  USERNAME: 'username',
  PASSWORD: 'password',
  PHONE: 'phone'
}

// Send Invite SMS
export const sendInviteSMSRequiredFields = {
  PHONE: 'phone',
  FROMNAME: 'fromName',
  FROMPHONE: 'fromPhone'
}

export const saveAuthDetailRequiredFields = {
  UID: 'uid',
  FIRSTNAME: 'first_name',
  LASTNAME: 'last_name',
  STREET: 'street',
  CITY: 'city',
  STATE: 'state',
  ZIPCODE: 'zipcode',
  BIRTHDAY: 'birthday',
  LICENSESTATE: 'licenseState',
  EMAIL: 'email',
  LICENSENUMBER: 'licenseNumber',
  FRONTID: 'frontID',
  BACKID: 'backID',
  SELFIE: 'selfie'
}

export const updateAuthRequiredFields = {
  UID: 'uid',
  FIRSTNAME: 'first_name',
  LASTNAME: 'last_name',
  SELFIE: 'selfie',
  EMAIL: 'email',
}


export const updatePassRequiredFields = {
  UID: 'uid',
  OLDPASS: 'oldPass',
  NEWPASS: 'newPass',
}

// the mandatory fields during resend code
export const resendCodeRequiredFields = {
  PHONE: 'phone'
}

// the mandatory fields during resend code
export const restoreAccountRequiredFields = {
  UID: 'uid'
}

export const verifyCodeRequiredFields = {
  OTP: 'otp',
  PHONE: 'phone'
}

export const recentSetUsersFields = {
  UID: 'uid',
  COUNT: 'count'
}

export const saveTransactionFields = {
  TO_ID: 'to_id',
  FROM_ID: 'from_id',
  NOTE: 'note',
  AMOUNT: 'amount',
  SYMBOL: 'symbol',
  TX: 'tx',
}

export const sendReferralCodeFields = {
  PHONE: 'phone',
  CODE: 'code',
  FROMPHONE: 'fromPhone',
  FROMNAME: 'fromName',
}

export const addNewCardFields = {
  USERID: 'userId',
  CARDNUMBER: 'card_number',
  EXPIREMONTH: 'expire_month',
  EXPIREYEAR: 'expire_year',
  CVV: 'cvv',
}


export const addNewBankFields = {
  USERID: 'userId',
  ACCNUM: 'account_number',
  BANKNAME: 'bank_name',
  ROUTINGNUMBER: 'routing_number',
}

// the mandatory fields to create a blog for a user
export const blogCreationRequiredFields = {
  USER_ID: 'userId',
  TITLE: 'title',
  DESCRIPTION: 'description'
}

// blog fields that can be updated
export const userStatusUpdateFields = {
  STATUS: 'status'
}

// blog fields that can be updated
export const possibleBlogUpdateFields = {
  TITLE: 'title',
  DESCRIPTION: 'description'
}

// user fields that can be updated
export const userUpdateFields = {
  USERNAME: 'username'
}

// user fields that can be updated
export const btcAddressUpdateFields = {
  BTCADDRESS: 'btc_wallet'
}

//////////////////////////////////////////// APP CONTROLLER //////////////////
// the mandatory fields during user auth
export const generateCallTokenFields = {
  CHANNELID: 'channelId',
  UID: 'uid',
  ROLE: 'role'
}

// db error codes for error handling
export const dbErrorCodes = {
  ER_DUP_ENTRY: 'ER_DUP_ENTRY'
}

// jwt expiry
export const jwtExpiry = 1 * 60 * 60

// attribute for the cookie to be created to save the jwt token
export const cookieAttributeForJwtToken = 'jwt_token'


export const USER_STATUS = {
  DELETED: -1,
  SUSPENDED: -2,
  REJECTED: -3,
  NEW_ACCOUNT: 0,
  SUBMITTED: 1,
  APPROVED: 2,
}