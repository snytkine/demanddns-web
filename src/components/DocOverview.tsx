import { Link } from 'react-router-dom';
import { docSearchConfig, docTopics, topicPath } from '../config/documentation';

/** The start of the documentation: every topic with a sentence about what it explains. */
export function DocOverview() {
  return (
    <>
      <h2>{docSearchConfig.overviewHeading}</h2>
      <ul className="docs__overview">
        {docTopics.map((topic) => (
          <li key={topic.id}>
            <Link to={topicPath(topic.id)}>{topic.title}</Link>
            <p>{topic.description}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
