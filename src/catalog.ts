export const categories = ['Obra', 'Prints', 'Fanzines'] as const;
type Piece = {
  title: string;
  category: (typeof categories)[number];
  description: string;
  images: number[];
  fields: Record<string, string>;
  availability?: string;
};
export const email: string = '';
export const alt = [
  '',
  'Tallos curvos con flores secas en tonos vino sobre papel ocre',
  'Sol marfil sobre las colinas y el mar al atardecer',
  'Retrato frontal de una figura con camiseta verde',
  'Arquitectura de formas geométricas en tonos cálidos',
];
export const picture = (id: number) => '/images/muestra-0' + id + '.svg';
export const works: Piece[] = [
  {
    title: 'Herbario',
    category: 'Obra',
    images: [1],
    description:
      'Los tallos se abren en distintas direcciones, como caminos que parten de un mismo punto.',
    fields: { Año: '', Técnica: '', Dimensiones: '', Serie: '' },
  },
  {
    title: 'Última luz',
    category: 'Obra',
    images: [2],
    description:
      'El sol queda suspendido sobre una sucesión de orillas. Las líneas del paisaje se repiten en el agua.',
    fields: { Año: '', Técnica: '', Dimensiones: '', Serie: '' },
  },
  {
    title: 'De frente',
    category: 'Prints',
    images: [3],
    description: 'Un retrato construido con planos de color y la curva de una mirada.',
    fields: { Año: '', Técnica: '', Formatos: '', Papel: '', Tiraje: '' },
  },
  {
    title: 'Entre orillas',
    category: 'Fanzines',
    images: [4, 1, 2, 3],
    description: 'Una secuencia de cuatro imágenes de ejemplo para probar la lectura de una edición.',
    fields: { Año: '', Páginas: '', Formato: '', Encuadernación: '' },
  },
];
