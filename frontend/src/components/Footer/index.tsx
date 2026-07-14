import { DefaultFooter } from '@ant-design/pro-layout';

const Footer: React.FC<{
  className?: string;
}> = ({ className }) => {
  const currentYear = new Date().getFullYear();

  return <DefaultFooter className={className} copyright={`${currentYear} LTS Group`} links={[]} />;
};

export default Footer;
