import type { Problem } from '/models/Problem.ts'

@ErrorHandler
export default class ProblemErrorHandler {
  @HandlesError
  @ResponseStatus(400)
  refuseItem(error: MenuItemRejected): Problem {
    return { code: 'menu-item-rejected', message: error.message }
  }

  @HandlesError
  @ResponseStatus(404)
  reportMissing(error: MenuItemMissing): Problem {
    return { code: 'menu-item-missing', message: error.message }
  }

  @HandlesError
  refuseRequest(error: RequestRejected): Problem {
    return { code: 'request-rejected', message: error.message }
  }

  @HandlesError
  refuseSize(error: BodyTooLarge): Problem {
    return { code: 'body-too-large', message: `The body has more than ${error.limitBytes} bytes.` }
  }

  @HandlesError
  reportFailure(error: UnexpectedError): Problem {
    return { code: 'unexpected-error', message: `The request failed. Reference: ${error.reference}` }
  }
}
