import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getTranslations } from 'next-intl/server';

export default async function ShowcasePage() {
  const common = await getTranslations('common');
  const showcase = await getTranslations('showcase');

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8 p-6">
      <h1 className="text-2xl font-bold">
        {showcase('title', { appName: common('appName') })}
      </h1>

      <section className="flex flex-wrap gap-3">
        <Button variant="primary">{common('save')}</Button>
        <Button variant="secondary">{common('cancel')}</Button>
        <Button variant="ghost">{common('back')}</Button>
        <Button variant="danger">{common('cancel')}</Button>
        <Button loading>{common('loading')}</Button>
        <Button disabled>{common('save')}</Button>
      </section>

      <section className="flex flex-wrap gap-2">
        <Badge variant="ai">{showcase('ai')}</Badge>
        <Badge variant="new">{showcase('new')}</Badge>
        <Badge variant="pro">{showcase('pro')}</Badge>
        <Badge variant="premium">{showcase('premium')}</Badge>
        <Badge variant="completed">{showcase('done')}</Badge>
      </section>

      <Field label={common('save')} placeholder={showcase('placeholder')} />
      <Input placeholder={common('loading')} />

      <Skeleton className="h-12 w-full" />
      <Progress value={65} />

      <Tabs defaultValue="a">
        <TabsList>
          <TabsTrigger value="a">{showcase('tabA')}</TabsTrigger>
          <TabsTrigger value="b">{showcase('tabB')}</TabsTrigger>
        </TabsList>
        <TabsContent value="a">{showcase('tabA')}</TabsContent>
        <TabsContent value="b">{showcase('tabB')}</TabsContent>
      </Tabs>
    </div>
  );
}
