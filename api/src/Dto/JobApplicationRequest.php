<?php

namespace App\Dto;

use App\Entity\JobApplication;
use App\Entity\Track;
use Symfony\Component\Validator\Constraints as Assert;

final readonly class JobApplicationRequest
{
    public function __construct(
        #[Assert\NotBlank]
        #[Assert\Length(max: 120)]
        public string $company = '',

        #[Assert\NotBlank]
        #[Assert\Length(max: 120)]
        public string $position = '',

        #[Assert\Choice(choices: Track::VALUES)]
        public ?string $track = null,

        #[Assert\Choice(choices: JobApplication::STATUSES)]
        public string $status = 'sent',

        #[Assert\Date]
        public ?string $appliedAt = null,

        #[Assert\Url(requireTld: true)]
        #[Assert\Length(max: 255)]
        public ?string $url = null,

        #[Assert\Length(max: 2000)]
        public ?string $notes = null,
    ) {
    }
}
