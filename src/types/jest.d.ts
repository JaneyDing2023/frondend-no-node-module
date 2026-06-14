declare global {
  namespace jest {
    interface Matchers {
      vegaToBeRequired(): CustomMatcherResult;
      vegaToHaveColor(color: string): CustomMatcherResult;
      vegaToHaveIcon(icon: string): CustomMatcherResult;
    }
  }
}
