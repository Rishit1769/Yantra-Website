import { Action, InnerHero, Site } from '../components/site'

export const metadata = { title: 'Page not found' }

export default function NotFound() {
  return <Site current="">
    <InnerHero label="404" title="Page not found." actions={<Action href="/" primary>Go to the homepage</Action>}>The address may have changed.</InnerHero>
  </Site>
}
