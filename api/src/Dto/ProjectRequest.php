<?php

namespace App\Dto;

use App\Entity\Project;
use App\Entity\Track;
use Symfony\Component\Validator\Constraints as Assert;

final readonly class ProjectRequest
{
    public function __construct(
        #[Assert\Choice(choices: Track::VALUES)]
        public string $track = '',

        #[Assert\NotBlank]
        #[Assert\Length(max: 120)]
        public string $title = '',

        #[Assert\Length(max: 2000)]
        public ?string $description = null,

        #[Assert\Url(requireTld: true)]
        #[Assert\Length(max: 255)]
        public ?string $repoUrl = null,

        #[Assert\Choice(choices: Project::STATUSES)]
        public string $status = 'todo',

        #[Assert\Regex('/^[a-z0-9-]{1,80}$/')]
        public ?string $curriculumKey = null,
    ) {
    }
}
