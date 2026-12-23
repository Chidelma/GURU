@Test(MenuTestSetup, {"partition":"tests"})
export default class ProblemErrorHandlerTest {
  async testNamesEachProblem(): Promise<void> {
    const handler = this.construct(ProblemErrorHandler)
    Assert.equals({ code: 'menu-item-rejected', message: 'a' }, handler.refuseItem(new MenuItemRejected('a')))
    Assert.equals({ code: 'menu-item-missing', message: 'b' }, handler.reportMissing(new MenuItemMissing('b')))
    Assert.equals({ code: 'request-rejected', message: 'c' }, handler.refuseRequest({ message: 'c' } as RequestRejected))
    const size = handler.refuseSize({ limitBytes: 5 } as BodyTooLarge)
    Assert.equals({ code: 'body-too-large', message: 'The body has more than 5 bytes.' }, size)
    const failure = handler.reportFailure({ reference: 'd' } as UnexpectedError)
    Assert.equals({ code: 'unexpected-error', message: 'The request failed. Reference: d' }, failure)
  }
}
